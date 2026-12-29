export const analytics = {
  track: (event: string, properties?: Record<string, any>) => {
    if (import.meta.env?.DEV) {
      console.log(`[Analytics Event]: ${event}`, properties || {});
    }
  },
};
