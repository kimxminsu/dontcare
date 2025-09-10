export interface SubscribeRequest { email: string; }

export interface SubscribeResponse {
  ok: true;
  message: string;
}

export interface ApiError {
  status: number;
  message: string;
}
