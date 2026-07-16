/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'Administrator'
  | 'PPC'
  | 'Inventory Team'
  | 'Purchase Team'
  | 'Production Team'
  | 'Import Team'
  | 'Bagging Team'
  | 'Viewer';

export interface UserInfo {
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface SharePointConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  siteId: string;
  eventsListId: string;
  lineItemsListId: string;
  baggingListId: string;
  useLiveConnection: boolean;
}

export interface JewelleryEvent {
  id: string; // EV0001, etc.
  name: string;
  date: string; // YYYY-MM-DD
  ppcPerson: string;
  stoneLineItemsCount: number;
  status: 'Not Started' | 'In Progress' | 'Completed';
  remarks?: string;
}

export type StoneSource = 'Inventory' | 'Purchase' | 'Production' | 'Import';

export interface LineItem {
  id: string; // EV0001-001, etc.
  eventId: string;
  stoneName: string;
  shapeSize: string;
  weight: number; // in carats
  cost: number;
  requiredQty: number;
  source: StoneSource;
  assignedTarget: number;
  fulfilledQty: number;
  remarks?: string;
}

export interface BaggingItem {
  lineId: string;
  eventId: string;
  eventName: string;
  stoneName: string;
  targetQty: number;
  stonesReceived: number;
  sourceForwardSelection: 'Ready for Setting' | 'Hold' | 'Repolishing' | 'Recutting';
  baggingComplete: boolean;
  remarks?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  recipient: string; // Role or email
  createdAt: string;
  isRead: boolean;
}

export interface AppState {
  events: JewelleryEvent[];
  lineItems: LineItem[];
  bagging: BaggingItem[];
  notifications: NotificationItem[];
  config: SharePointConfig;
}
