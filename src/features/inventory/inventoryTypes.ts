export interface Inventory {
  id: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  createdAt: string;

  drug: {
    id: string;
    name: string;
  };
}
