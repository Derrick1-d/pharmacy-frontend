export interface Supplier {
  id: string;
  name: string;
}

export interface Drug {
  id: string;
  name: string;
}

export interface Inventory {
  id: string;
  batchCode: string;
  expiryDate: string;
}

export interface PurchaseItem {
  id: string;
  drug: Drug;
  quantity: number;
  unitCost: number;
  inventory: Inventory;
}

export interface Purchase {
  id: string;
  supplier: Supplier;
  items: PurchaseItem[];
  createdAt: string;
}
