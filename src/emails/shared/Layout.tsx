import { Body, Head, Html, Preview } from 'react-email';
import * as React from 'react';

import EmailContent from './EmailContent';
import { THEMES } from './constants';
import { body } from './styles';

// The emails are written in German; screen readers pronounce them by this language. Body takes
// its own `lang` (it repeats it on its wrapper cell) and defaults to English, so it is set on both.
const EMAIL_LANGUAGE = 'de';

interface EmailLayoutProps {
  children: React.ReactNode;
  previewText: string;
  themeContent: (typeof THEMES)[keyof typeof THEMES];
  unsubscribeLink?: boolean;
}

export const EmailLayout = ({
  children,
  previewText,
  themeContent,
  unsubscribeLink,
}: EmailLayoutProps) => {
  return (
    <Html lang={EMAIL_LANGUAGE}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="x-apple-disable-message-reformatting" />
        <style type="text/css">
          {`body {background-color: #fafbfb; padding:0;}`}
        </style>
      </Head>
      <Preview>{previewText}</Preview>
      <Body style={body} lang={EMAIL_LANGUAGE}>
        <EmailContent
          themeContent={themeContent}
          unsubscribeLink={unsubscribeLink}
        >
          {children}
        </EmailContent>
      </Body>
    </Html>
  );
};

export default EmailLayout;
