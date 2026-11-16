import { defineMiddleware } from 'astro:middleware';
import { getActionContext } from 'astro:actions';
import { hasValidSession } from '@/lib/session';
import { PUBLIC_ACTIONS } from '@/lib/admin/public-actions';

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.isAdmin = hasValidSession(context.cookies);

  // Default-deny for actions: anything that is not explicitly public needs a
  // valid admin session. This runs before input parsing and before the handler,
  // so an unauthenticated request can never reach a database or blob write.
  const { action } = getActionContext(context);
  if (action && !PUBLIC_ACTIONS.has(action.name) && !context.locals.isAdmin) {
    return new Response(JSON.stringify({ type: 'AstroActionError', code: 'UNAUTHORIZED', message: 'Admin session required.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  return next();
});
