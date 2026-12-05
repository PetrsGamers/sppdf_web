/** True inside a serverless function (Netlify runs Next.js on AWS Lambda), where no process lives on between requests. */
export const isServerless = (): boolean => Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)
