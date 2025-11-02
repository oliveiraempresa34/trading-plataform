import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { MarketDataService } from '../modules/market-data/market-data.service';

interface SubscriptionData {
  symbol: string;
  interval: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class MarketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MarketGateway.name);
  private subscriptions: Map<string, Set<string>> = new Map(); // streamName -> Set of socketIds
  private clientSubscriptions: Map<string, Set<string>> = new Map(); // socketId -> Set of streamNames

  constructor(private marketDataService: MarketDataService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.clientSubscriptions.set(client.id, new Set());
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);

    // Unsubscribe from all streams for this client
    const clientStreams = this.clientSubscriptions.get(client.id);
    if (clientStreams) {
      clientStreams.forEach((streamName) => {
        this.removeClientFromStream(client.id, streamName);
      });
      this.clientSubscriptions.delete(client.id);
    }
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SubscriptionData,
  ) {
    const { symbol, interval } = data;
    const streamName = `${symbol.toLowerCase()}_${interval}`;

    this.logger.log(`Client ${client.id} subscribing to ${streamName}`);

    // Add client to stream subscribers
    if (!this.subscriptions.has(streamName)) {
      this.subscriptions.set(streamName, new Set());

      // Start Binance WebSocket subscription
      this.marketDataService.subscribeToRealtime(symbol, interval, (klineData) => {
        // Broadcast to all clients subscribed to this stream
        const subscribers = this.subscriptions.get(streamName);
        if (subscribers && subscribers.size > 0) {
          subscribers.forEach((socketId) => {
            this.server.to(socketId).emit('kline', {
              symbol,
              interval,
              data: klineData,
            });
          });
        }
      });
    }

    this.subscriptions.get(streamName).add(client.id);
    this.clientSubscriptions.get(client.id).add(streamName);

    return { success: true, message: `Subscribed to ${streamName}` };
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SubscriptionData,
  ) {
    const { symbol, interval } = data;
    const streamName = `${symbol.toLowerCase()}_${interval}`;

    this.logger.log(`Client ${client.id} unsubscribing from ${streamName}`);

    this.removeClientFromStream(client.id, streamName);

    return { success: true, message: `Unsubscribed from ${streamName}` };
  }

  @SubscribeMessage('getHistory')
  async handleGetHistory(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { symbol: string; interval: string; limit?: number },
  ) {
    try {
      const history = await this.marketDataService.getHistoricalData(
        data.symbol,
        data.interval,
        data.limit || 500,
      );

      return {
        success: true,
        symbol: data.symbol,
        interval: data.interval,
        data: history,
      };
    } catch (error) {
      this.logger.error(`Error fetching history: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  private removeClientFromStream(clientId: string, streamName: string) {
    const streamSubscribers = this.subscriptions.get(streamName);
    if (streamSubscribers) {
      streamSubscribers.delete(clientId);

      // If no more subscribers, unsubscribe from Binance
      if (streamSubscribers.size === 0) {
        this.logger.log(`No more subscribers for ${streamName}, closing Binance connection`);
        this.marketDataService.unsubscribeFromRealtime(streamName);
        this.subscriptions.delete(streamName);
      }
    }

    const clientStreams = this.clientSubscriptions.get(clientId);
    if (clientStreams) {
      clientStreams.delete(streamName);
    }
  }
}
