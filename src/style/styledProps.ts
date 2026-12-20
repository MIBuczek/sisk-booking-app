/**
 * Builds a `shouldForwardProp` filter for styled-components.
 *
 * styled-components forwards every prop the CSS does not consume, so a styling
 * prop such as `small` reaches the element and React logs an unknown attribute
 * warning for it. The filter keeps those props out of the DOM while leaving
 * them available to the styles and to wrapped components.
 *
 * @param {string[]} blocked prop names that only drive the styles
 * @returns {(prop: string) => boolean}
 */
const omitProps =
   (...blocked: string[]) =>
   (prop: string): boolean =>
      !blocked.includes(prop);

export default omitProps;
