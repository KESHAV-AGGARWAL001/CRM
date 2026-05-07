import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "../route";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import {
  MOCK_PROPERTY,
  MOCK_ORG_ID,
  MOCK_USER,
  createMockSupabase,
  createMockAuthResult,
  createMockAuthFailure,
} from "@/test/fixtures";

function createRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as Parameters<typeof GET>[0];
}

describe("GET /api/properties", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/properties");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns paginated properties for org", async () => {
    const mockSupabase = createMockSupabase({
      data: [MOCK_PROPERTY],
      count: 1,
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?page=1&limit=20");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.properties).toEqual([MOCK_PROPERTY]);
    expect(json.total).toBe(1);
    expect(json.page).toBe(1);
  });

  it("filters by status", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?status=available");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("status", "available");
  });

  it("filters by listing_type", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?listing_type=rent");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("listing_type", "rent");
  });

  it("filters by property_type", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?property_type=villa");
    await GET(req);

    expect(mockSupabase.eq).toHaveBeenCalledWith("property_type", "villa");
  });

  it("applies city filter with sanitization", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?city=Mumbai");
    await GET(req);

    expect(mockSupabase.ilike).toHaveBeenCalled();
  });

  it("applies search filter with sanitization", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?search=apartment");
    await GET(req);

    expect(mockSupabase.or).toHaveBeenCalled();
  });

  it("applies price range filters", async () => {
    const mockSupabase = createMockSupabase({ data: [], count: 0 });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties?min_price=5000000&max_price=10000000");
    await GET(req);

    expect(mockSupabase.gte).toHaveBeenCalledWith("price", 5000000);
    expect(mockSupabase.lte).toHaveBeenCalledWith("price", 10000000);
  });

  it("returns 500 on database error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "Query failed" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties");
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.error).toBe("Query failed");
  });
});

describe("POST /api/properties", () => {
  const validPropertyBody = {
    title: "3 BHK Apartment",
    address: "123 MG Road",
    city: "Mumbai",
    property_type: "apartment",
    listing_type: "sale",
    price: 8500000,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthFailure(401, "Unauthorized")
    );

    const req = createRequest("http://localhost/api/properties", {
      method: "POST",
      body: JSON.stringify(validPropertyBody),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("creates property with valid data and returns 201", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_PROPERTY });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties", {
      method: "POST",
      body: JSON.stringify(validPropertyBody),
    });
    const res = await POST(req);

    expect(res.status).toBe(201);
  });

  it("returns 400 on invalid data", async () => {
    const mockSupabase = createMockSupabase();
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties", {
      method: "POST",
      body: JSON.stringify({ title: "" }),
    });
    const res = await POST(req);

    expect(res.status).toBe(400);
  });

  it("sets listed_by and organization_id from auth context", async () => {
    const mockSupabase = createMockSupabase({ data: MOCK_PROPERTY });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties", {
      method: "POST",
      body: JSON.stringify(validPropertyBody),
    });
    await POST(req);

    expect(mockSupabase.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        listed_by: MOCK_USER.id,
        organization_id: MOCK_ORG_ID,
      })
    );
  });

  it("returns 500 on insert error", async () => {
    const mockSupabase = createMockSupabase({
      data: null,
      error: { message: "Insert failed" },
    });
    vi.mocked(authenticateAndGetOrg).mockResolvedValue(
      createMockAuthResult({ supabase: mockSupabase })
    );

    const req = createRequest("http://localhost/api/properties", {
      method: "POST",
      body: JSON.stringify(validPropertyBody),
    });
    const res = await POST(req);

    expect(res.status).toBe(500);
  });
});
