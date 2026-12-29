import worker from '../../worker/index';

export const onRequest: PagesFunction<Env> = async (context) => {
  return worker.fetch(context.request, context.env);
};

