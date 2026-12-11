import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * The HTML document for the web build.
 *
 * viewport-fit=cover is the reason this file exists. Without it iOS Safari reports every
 * env(safe-area-inset-*) as 0, so useSafeAreaInsets returns zero on web and the bottom
 * navigation sits in the screen's curved corners and under the home indicator. With it, the
 * insets the shell already applies take effect.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <meta content="IE=edge" httpEquiv="X-UA-Compatible" />
        <meta
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
          name="viewport"
        />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
