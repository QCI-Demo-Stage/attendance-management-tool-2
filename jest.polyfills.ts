/**
 * Jest's jsdom environment does not always provide the Fetch `Response` constructor used in tests.
 * This is intentionally tiny: production code uses the browser/Vite runtime implementation.
 */
class TestResponse {
  public readonly ok: boolean;
  public readonly status: number;

  constructor(
    private readonly bodyText: string,
    init?: { status?: number },
  ) {
    this.status = init?.status ?? 200;
    this.ok = this.status >= 200 && this.status < 300;
  }

  async text(): Promise<string> {
    return this.bodyText;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).Response = TestResponse;
