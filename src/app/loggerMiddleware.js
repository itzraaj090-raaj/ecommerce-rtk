export const loggerMiddleware = (storeAPI) => (next) => (action) => {
  console.log('[Analytics/Logger] Dispatching:', action.type);
  const result = next(action);
  console.log('[Analytics/Logger] Next State:', storeAPI.getState());
  return result;
};