import styled from 'styled-components';

/**
 * Label HTML Element
 *
 * A `label`, not a `span`: forms pass `htmlFor` so the visible text is the
 * control's accessible name.
 */
const Label = styled.label`
   color: ${({theme}) => theme.darkGrey};
   font-size: ${({theme}) => theme.fontSize.m};
   font-weight: ${({theme}) => theme.bold};
   margin: 8px;
`;

export default Label;
