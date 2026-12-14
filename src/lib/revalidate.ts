import { revalidatePath } from 'next/cache'

/**
 * Detail pages are cached for a few minutes so they load fast. Called after an
 * admin saves or deletes content, this drops that cache so edits show at once.
 * Outside a Next.js request (scripts, seeding) there is nothing to refresh.
 */
export function revalidateSite(): void {
  try {
    revalidatePath('/', 'layout')
  } catch {
    /* not in a request context */
  }
}
