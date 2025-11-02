/**
 * Utility functions for capturing and restoring chart state
 */

export interface ChartSnapshot {
  overlays: any[];
  indicators: any[];
  settings: any;
  klineData?: any[];
  metadata: {
    symbol: string;
    timeframe: string;
    capturedAt: string;
  };
}

/**
 * Capture complete state of a KLineChart instance
 */
export function captureChartSnapshot(
  chart: any,
  symbol: string,
  timeframe: string,
  includeKlineData: boolean = false
): ChartSnapshot {
  if (!chart) {
    throw new Error('Chart instance is required');
  }

  // Get all panes
  const panes = chart.getPanes();

  // Collect all overlays (drawings) from all panes
  const overlays: any[] = [];
  panes.forEach((pane: any) => {
    const paneOverlays = chart.getOverlays(pane.id);
    if (paneOverlays && paneOverlays.length > 0) {
      overlays.push(...paneOverlays.map((overlay: any) => ({
        ...overlay,
        paneId: pane.id,
      })));
    }
  });

  // Collect all indicators from all panes
  const indicators: any[] = [];
  panes.forEach((pane: any) => {
    const paneIndicators = chart.getIndicators(pane.id);
    if (paneIndicators && paneIndicators.length > 0) {
      indicators.push(...paneIndicators.map((indicator: any) => ({
        ...indicator,
        paneId: pane.id,
      })));
    }
  });

  // Get chart styles/settings
  const settings = chart.getStyles();

  // Optionally get kline data
  let klineData = undefined;
  if (includeKlineData) {
    klineData = chart.getDataList();
  }

  return {
    overlays,
    indicators,
    settings,
    klineData,
    metadata: {
      symbol,
      timeframe,
      capturedAt: new Date().toISOString(),
    },
  };
}

/**
 * Restore chart state from snapshot
 */
export function restoreChartSnapshot(chart: any, snapshot: ChartSnapshot) {
  if (!chart || !snapshot) {
    throw new Error('Chart instance and snapshot are required');
  }

  // Clear existing overlays and indicators
  const panes = chart.getPanes();
  panes.forEach((pane: any) => {
    chart.removeOverlay(pane.id);
    const indicators = chart.getIndicators(pane.id);
    indicators.forEach((ind: any) => {
      chart.removeIndicator(pane.id, ind.name);
    });
  });

  // Restore kline data if available
  if (snapshot.klineData && snapshot.klineData.length > 0) {
    chart.applyNewData(snapshot.klineData);
  }

  // Restore settings
  if (snapshot.settings) {
    chart.setStyles(snapshot.settings);
  }

  // Restore indicators
  if (snapshot.indicators && snapshot.indicators.length > 0) {
    snapshot.indicators.forEach((indicator: any) => {
      try {
        const isOverlay = indicator.paneId === 'candle_pane';
        const options = indicator.paneId ? { id: indicator.paneId } : {};
        chart.createIndicator(indicator.name, isOverlay, options);
      } catch (e) {
        console.warn(`Failed to restore indicator ${indicator.name}:`, e);
      }
    });
  }

  // Restore overlays (drawings)
  if (snapshot.overlays && snapshot.overlays.length > 0) {
    snapshot.overlays.forEach((overlay: any) => {
      try {
        chart.createOverlay({
          name: overlay.name,
          points: overlay.points,
          styles: overlay.styles,
          paneId: overlay.paneId,
        });
      } catch (e) {
        console.warn(`Failed to restore overlay ${overlay.name}:`, e);
      }
    });
  }
}

/**
 * Generate thumbnail from chart
 * This uses the chart's built-in screenshot capability
 */
export function generateChartThumbnail(chart: any): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      if (!chart) {
        reject(new Error('Chart instance is required'));
        return;
      }

      // Use KLineChart's screenshot API if available
      if (typeof chart.getConvertPictureUrl === 'function') {
        const dataUrl = chart.getConvertPictureUrl();
        resolve(dataUrl);
      } else {
        // Fallback: get the canvas element and convert to data URL
        const canvasElement = chart.getDom()?.querySelector('canvas');
        if (canvasElement) {
          const dataUrl = canvasElement.toDataURL('image/png', 0.8);
          resolve(dataUrl);
        } else {
          reject(new Error('Could not find chart canvas'));
        }
      }
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Validate snapshot data
 */
export function validateSnapshot(snapshot: any): boolean {
  if (!snapshot) return false;

  const required = ['overlays', 'indicators', 'settings', 'metadata'];
  return required.every(field => field in snapshot);
}
