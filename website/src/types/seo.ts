export interface Seo {
  canonical?: string;
  opengraphDescription?: string;
  opengraphImage?: {
    alt?: string;
    height?: string;
    sourceUrl: string;
    type?: string;
    width?: string;
  };
  opengraphModifiedTime?: string;
  opengraphPublishedTime?: string;
  opengraphSiteName?: string;
  opengraphTitle?: string;
  opengraphType?: string;
  /** `noindex`/`nofollow` from the CMS SEO fields; unset means the default (index, follow). */
  robots?: string;
  title?: string;
}
