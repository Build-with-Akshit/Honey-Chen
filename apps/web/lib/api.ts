const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store', // Prevent aggressive Next.js caching on Vercel
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) {
      let errorMessage = `API Error: ${res.status} ${res.statusText}`;
      try {
        const errorData = await res.json();
        if (errorData.error) errorMessage = errorData.error;
      } catch (e) {}
      throw new Error(errorMessage);
    }
    return await res.json();
  } catch (err: any) {
    console.warn(`API call to ${endpoint} failed, checking fallback:`, err.message);
    throw err;
  }
}

function notifyDataChanged() {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("honeychain_public_stats");
      localStorage.setItem("honeychain_last_mutation", String(Date.now()));
      window.dispatchEvent(new CustomEvent("honeychain:data-sync"));
    } catch (e) {}
  }
}

export const honeyApi = {
  getStatus: () => fetchApi<any>("/status"),
  getClusters: () => fetchApi<any[]>("/clusters"),
  getHiveMetadata: (clusterId?: number) =>
    fetchApi<{
      success: boolean;
      data: {
        clusterId: number;
        clusterName: string;
        district: string;
        state: string;
        agroClimaticZone: string;
        sectors: string[];
        floralSources: string[];
        beeSpecies: Array<{ value: string; label: string }>;
        frameSpecs: string[];
      };
      source: string;
    }>(`/hives/metadata${clusterId ? `?clusterId=${clusterId}` : ""}`),
  getHives: () => fetchApi<any[]>(`/hives?t=${Date.now()}`),
  getHive: (id: string) => fetchApi<any>(`/hives/${id}`),
  getHiveTelemetry: (hiveCode: string, limit = 30, range?: string, latestOnly?: boolean, fresh?: boolean) => {
    const q = new URLSearchParams();
    q.set("hiveCode", hiveCode);
    if (limit) q.set("limit", String(limit));
    if (range) q.set("range", range);
    if (latestOnly) q.set("latestOnly", "true");
    if (fresh) q.set("fresh", "true");
    return fetchApi<{
      hiveCode: string;
      hiveId: number;
      location?: string;
      flowerSource?: string;
      beeColonyType?: string;
      installationDate?: string | null;
      firstReadingDate?: string | null;
      readings: any[];
      harvestEvents?: Array<{
        id: number;
        batchId: string;
        harvestDate: string;
        quantityKg: number;
        honeyType: string;
      }>;
      latestPrediction?: any;
      edgeDiagnostics?: any;
      latestSource?: string;
      serverTime: string;
    }>(`/iot?${q.toString()}`);
  },
  deleteHive: async (id: string | number) => {
    const res = await fetchApi<any>(`/hives/${id}`, { method: "DELETE" });
    notifyDataChanged();
    return res;
  },
  createHive: async (data: any) => {
    const res = await fetchApi<any>("/hives", { method: "POST", body: JSON.stringify(data) });
    notifyDataChanged();
    return res;
  },
  postReading: (data: any) =>
    fetchApi<any>("/iot/readings", { method: "POST", body: JSON.stringify(data) }),
  getBatches: (fresh?: boolean) =>
    fetchApi<any[]>(`/batches?t=${Date.now()}${fresh ? "&fresh=true" : ""}`),
  getBatch: (id: string) => fetchApi<any>(`/batches/${id}`),
  createBatch: async (data: any) => {
    const res = await fetchApi<any>("/batches", { method: "POST", body: JSON.stringify(data) });
    notifyDataChanged();
    return res;
  },
  transferBatch: async (id: string, data: any) => {
    const res = await fetchApi<any>(`/batches/${id}/transfer`, { method: "POST", body: JSON.stringify(data) });
    notifyDataChanged();
    return res;
  },
  tamperBatch: (id: string, action: "tamper" | "restore" = "tamper") =>
    fetchApi<any>(`/batches/${id}/tamper`, { method: "POST", body: JSON.stringify({ action }) }),
  recallBatch: async (id: string, data: { action: "recall" | "restore"; reason?: string; authority?: string }) => {
    const res = await fetchApi<any>(`/batches/${id}/recall`, { method: "POST", body: JSON.stringify(data) });
    notifyDataChanged();
    return res;
  },
  submitQualityTest: (data: any) =>
    fetchApi<any>("/quality/submit", { method: "POST", body: JSON.stringify(data) }),
  getHiveAI: (id: string, params?: { temp?: number; humidity?: number; weight?: number; activity?: number }) => {
    const qs = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return fetchApi<any>(`/ai/hive/${id}${qs}`);
  },
  simulateHiveAI: (id: string, data: any) =>
    fetchApi<any>(`/ai/hive/${id}`, { method: "POST", body: JSON.stringify(data) }),
  analyzeReport: (data: any) =>
    fetchApi<any>("/ai/analyze-report", { method: "POST", body: JSON.stringify(data) }),
  chatAI: (data: {
    query: string;
    hiveCode?: string;
    sessionId?: string;
    telemetry?: any;
    history?: any[];
    userName?: string;
    userRole?: string;
    preferredLanguage?: "en" | "hi";
    isVoiceInput?: boolean;
  }) => fetchApi<any>("/ai/chat", { method: "POST", body: JSON.stringify(data) }),
  getChatSessions: () => fetchApi<{ sessions: any[] }>("/ai/chat/sessions"),
  createChatSession: (data?: { title?: string; hiveCode?: string }) =>
    fetchApi<{ session: any }>("/ai/chat/sessions", { method: "POST", body: JSON.stringify(data || {}) }),
  getSessionMessages: (sessionId: string) =>
    fetchApi<{ session: any; messages: any[] }>(`/ai/chat/sessions/${sessionId}`),
  renameChatSession: (sessionId: string, title: string) =>
    fetchApi<{ success: boolean; session: any }>(`/ai/chat/sessions/${sessionId}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),
  deleteChatSession: (sessionId: string) =>
    fetchApi<{ success: boolean }>(`/ai/chat/sessions/${sessionId}`, { method: "DELETE" }),
  getChatHistory: () => fetchApi<{ messages: any[]; count: number; encrypted: boolean }>("/ai/chat/history"),
  clearChatHistory: () => fetchApi<any>("/ai/chat/history", { method: "DELETE" }),
  verifyBatch: (batchId: string, query?: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") q.set(k, v);
      });
    }
    const qs = q.toString();
    return fetchApi<any>(`/trace/${batchId}${qs ? `?${qs}` : ""}`);
  },
  getBatchLineage: (batchId: string, jar?: string) => {
    const q = jar ? `?jar=${encodeURIComponent(jar)}` : "";
    return fetchApi<any>(`/batches/${batchId}/lineage${q}`);
  },
  getBlockchainStatus: () => fetchApi<any>("/blockchain/status"),
  getUsers: (params?: { role?: string; roles?: string }) => {
    if (!params) return fetchApi<any[]>("/users");
    const query = new URLSearchParams();
    if (params.role) query.set("role", params.role);
    if (params.roles) query.set("roles", params.roles);
    const qs = query.toString();
    return fetchApi<any[]>(qs ? `/users?${qs}` : "/users");
  },
  getEligibleFacilities: (batchId: string) => {
    return fetchApi<{
      batch: any;
      sender: any;
      workflow: {
        currentStage: string;
        currentStageLabel: string;
        nextStage: string;
        nextStageLabel: string;
        blockchainStageInt: number;
        allowedRole: string;
        targetFacilityType: string;
        requirementText: string;
        isMandatory: boolean;
        isTransferable: boolean;
        blockReason?: string | null;
      };
      facilities: Array<{
        id: number;
        name: string;
        role: string;
        facilityType: string;
        organization: string;
        location: string;
        walletAddress: string;
        isVerified: boolean;
        certificationStatus: string;
        operationalStatus: string;
        supportedStages: string[];
        canReceive: boolean;
      }>;
    }>(`/facilities/eligible?batchId=${encodeURIComponent(batchId)}`);
  },
  getSimulatorFleetStatus: async () => {
    try {
      return await fetchApi<{
        hives: Record<string, {
          hiveCode: string;
          status: string;
          desiredState: string;
          hiveBiologicalActive: boolean;
          iotDeviceEnabled: boolean;
          networkConnected: boolean;
          bufferCount: number;
          lastSuccessfulSend: string | null;
          consecutiveFailures: number;
          totalReadingsSent: number;
          temperature?: number | null;
          humidity?: number | null;
          weight?: number | null;
        }>;
        timestamp: string;
      }>("/iot/simulator/fleet");
    } catch (e) {
      return { hives: {}, timestamp: new Date().toISOString() };
    }
  },
  getSimulatorStatus: async (hiveCode: string) => {
    try {
      return await fetchApi<{
        status: string;
        active: boolean;
        desiredState?: string;
        runtimeState?: string;
        hiveBiologicalActive?: boolean;
        iotDeviceEnabled?: boolean;
        networkConnected?: boolean;
        bufferCount?: number;
        lastSuccessfulSend?: string | null;
        consecutiveFailures?: number;
      }>(`/iot/simulator/status?hiveCode=${encodeURIComponent(hiveCode)}`);
    } catch (e) {
      // Graceful offline fallback
      return {
        status: "STOPPED",
        active: false,
        hiveBiologicalActive: false,
        iotDeviceEnabled: false,
        networkConnected: true,
        bufferCount: 0,
      };
    }
  },
  startSimulator: async (hiveCode: string, behaviorType?: string) => {
    return await fetchApi<any>("/iot/simulator/start", {
      method: "POST",
      body: JSON.stringify({ hiveCode, behaviorType }),
    });
  },
  stopSimulator: async (hiveCode: string) => {
    return await fetchApi<any>("/iot/simulator/stop", {
      method: "POST",
      body: JSON.stringify({ hiveCode }),
    });
  },
  toggleHiveBiology: async (hiveCode: string, active: boolean) => {
    return await fetchApi<any>("/iot/simulator/hive-toggle", {
      method: "POST",
      body: JSON.stringify({ hiveCode, active }),
    });
  },
  toggleIotDevice: async (hiveCode: string, enabled: boolean) => {
    return await fetchApi<any>("/iot/simulator/iot-toggle", {
      method: "POST",
      body: JSON.stringify({ hiveCode, enabled }),
    });
  },
  toggleNetwork: async (hiveCode: string, connected: boolean) => {
    return await fetchApi<any>("/iot/simulator/network-toggle", {
      method: "POST",
      body: JSON.stringify({ hiveCode, connected }),
    });
  },
  syncBuffer: async (hiveCode: string) => {
    return await fetchApi<any>("/iot/simulator/sync-buffer", {
      method: "POST",
      body: JSON.stringify({ hiveCode }),
    });
  },
  resetHiveSimulator: async (hiveCode: string) => {
    return await fetchApi<any>("/iot/simulator/hive-reset", {
      method: "POST",
      body: JSON.stringify({ hiveCode }),
    });
  },
  notifyHarvestToSimulator: async (hiveCode: string, harvestedKg: number, postHarvestGrossKg?: number) => {
    return await fetchApi<any>("/iot/simulator/harvest-notify", {
      method: "POST",
      body: JSON.stringify({ hiveCode, harvestedKg, postHarvestGrossKg }),
    });
  },
};

