import { handleCoreApi } from '../../server/core-api';

export const onRequest = async (context: { request: Request; env: any }) => {
  return handleCoreApi(context.request, context.env);
};
