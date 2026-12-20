export interface ApiResponse<T> {
  data: T;
}

export interface HealthResponse {
  status: "ok";
}
