export type AlertType = 'LOW_STOCK' | 'EXPIRING' | 'EXPIRED';

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  createdAt: string;
}
