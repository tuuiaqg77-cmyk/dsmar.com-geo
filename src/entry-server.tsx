/// <reference types="node" />

import { PassThrough } from "node:stream";
import { createElement } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "./App";
import { LangProvider } from "./lib/i18n";
import { localizedPath, resolvePageSeo } from "./lib/pageSeo";

export { localizedPath, resolvePageSeo };

export function render(url: string) {
  const isChinese = /^\/zh(?:\/|$)/.test(url.split("?")[0]);
  const initialLang = isChinese ? "zh" : "en";
  const basename = isChinese ? "/zh" : undefined;
  return new Promise<string>((resolve, reject) => {
    const body = new PassThrough();
    const chunks: Buffer[] = [];
    body.on("data", (chunk: Buffer) => chunks.push(chunk));
    let didError = false;
    body.on("end", () => {
      if (didError) reject(new Error(`Server rendering reported an error for ${url}`));
      else resolve(Buffer.concat(chunks).toString("utf8"));
    });
    body.on("error", reject);

    const stream = renderToPipeableStream(
      createElement(
        StaticRouter,
        { basename, location: url },
        createElement(LangProvider, { initialLang }, createElement(AppRoutes)),
      ),
      {
        onAllReady() {
          stream.pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          didError = true;
          console.error(`SSR error for ${url}:`, error);
        },
      },
    );

  });
}
