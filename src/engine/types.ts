export interface BillItem {
  id: string;
  name: string;
  priceCents: number; // integer cents, never a float
  assignedTo: string | 'shared'; // person id or "shared"
}

export interface Person {
  id: string;
  name: string;
}

export type TipSplitMode = 'equal' | 'proportional';
export type TaxSplitMode = 'equal' | 'proportional';

export interface BillInput {
  people: Person[];
  items: BillItem[];
  tipPercent: number;       // e.g., 15 for 15%, 0 for no tip
  tipSplitMode: TipSplitMode;
  taxCents: number;         // integer cents
  taxSplitMode: TaxSplitMode;
}

export interface PersonTotal {
  personId: string;
  name: string;
  subtotalCents: number;  // assigned items + share of shared items
  tipCents: number;
  taxCents: number;
  totalCents: number;     // subtotalCents + tipCents + taxCents
}

export interface BillResult {
  perPerson: PersonTotal[];
  billTotalCents: number;     // sum of all item priceCents (pre-tip, pre-tax)
  tipTotalCents: number;      // computed tip in integer cents
  taxTotalCents: number;      // tax input (passed through unchanged)
  grandTotalCents: number;    // sum of perPerson[].totalCents — MUST equal billTotalCents + tipTotalCents + taxTotalCents
  roundingNote: string | null; // null when no remainder cents; engine-constructed at distribution time
}
