import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./server";

export const { GET, POST } = createRouteHandler({
    router: ourFileRouter,
});