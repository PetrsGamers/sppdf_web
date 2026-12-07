/** True on Vercel, where function instances are frozen between requests and no process lives on. */
export const isServerless = (): boolean => Boolean(process.env.VERCEL)
