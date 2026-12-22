import * as React from 'react';
import styled from 'styled-components';
import omitProps from 'style/styledProps';

interface TextAreaType {
   invalid?: boolean;
}

/**
 * Textarea Input HTML Element.
 */
const TextAreaField = styled.textarea
   .attrs((props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & TextAreaType) => ({
      'aria-invalid': props.invalid || undefined
   }))
   .withConfig({shouldForwardProp: omitProps('invalid')})<TextAreaType>`
   width: 390px;
   height: 135px;
   border-radius: 5px;
   background: #eaeaea;
   color: ${({theme}) => theme.darkGrey};
   font-size: ${({theme}) => theme.fontSize.s};
   font-weight: ${({theme}) => theme.bold};
   resize: none;
   padding: 10px;
   text-align: left;
   letter-spacing: -0.5px;
   border: ${({invalid}) => (invalid ? '1px solid #cc0000' : ' 1px solid#afbf36')};
   transition: 0.4s;
   &:active,
   &:focus {
      box-shadow: inset 0px -17px 15px -25px rgb(66 68 90);
   }
   &::placeholder {
      color: #b9b8b8;
      text-align: left;
      font-family: 'Oswald', sans-serif;
   }
   &:read-only {
      color: #b9b8b8;
   }
   @media (max-width: 890px) {
      width: 320px;
   }
`;

export default TextAreaField;
