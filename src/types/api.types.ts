// api.types.ts
export interface API {
    id: string;
    name: string;
    category: string;
    description: string;
    subscribed: boolean;
    pricing: string;
    status: "live" | "test";
    usage: number;
    rateLimit: string;
    sampleRequest: string;
    sampleResponse: string;
    documentationLink: string;
    sdkLinks: {
      language: string;
      url: string;
    }[];
  }

  export interface ApiLog {
    requestId: string;
    endpoint: string;
    method: string;
    statusCode: number;
    timestamp: string;
    duration: number;
    ipAddress: string;
    requestHeaders: Record<string, string>;
    requestBody?: any;
    responseHeaders: Record<string, string>;
    responseBody: any;
  }