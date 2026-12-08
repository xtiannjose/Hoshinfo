/**
 * A page's first element: the top of the document, taking no room. Next scrolls a new page into view only when the top
 * of the page's first element is above the window (InnerScrollHandler in
 * node_modules/next/dist/client/components/layout-router.js, "exit early"). The page itself starts below the header,
 * so after a click from a page scrolled less than the header's height Next kept that scroll, with part of the header
 * out of view (T-30). This element is above the window whenever the old page was scrolled at all.
 */
export function PageTop() {
  return <span aria-hidden className="absolute top-0" />;
}
