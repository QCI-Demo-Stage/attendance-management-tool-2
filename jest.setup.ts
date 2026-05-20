import "@testing-library/jest-dom";

beforeEach(() => {
  globalThis.__AMT2_API_BASE_URL_OVERRIDE__ = "";
  global.fetch = jest.fn() as jest.MockedFunction<typeof fetch>;
});

afterEach(() => {
  globalThis.__AMT2_API_BASE_URL_OVERRIDE__ = undefined;
  jest.resetAllMocks();
});
