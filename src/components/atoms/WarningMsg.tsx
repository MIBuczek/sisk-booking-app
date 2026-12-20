import * as React from 'react';
import {BsExclamationTriangle} from 'react-icons/bs';
import styled from 'styled-components';

const WarningTextContent = styled.span`
   font-size: 12px;
   color: ${({theme}) => theme.darkGrey};
   font-weight: 400;
   display: flex;
   align-items: center;
   letter-spacing: -0.5px;
   position: relative;
   top: 3px;
   text-transform: none;
   text-decoration: ${({theme}) => `underline ${theme.warning}`};

   &.full {
      font-size: 14px;
      width: 100%;
      margin: 5px 40px;
   }

   &.bookingForm {
      text-align: center;
      width: 90%;

      svg {
         width: 30px;
         height: 30px;
      }
   }

   svg {
      height: 15px;
      width: 12px;
      margin-left: 3px;
      color: ${({theme}) => theme.warning};
   }
`;

interface IProps {
   innerText: string;
   className: string;
}

/**
 * Warning Message Component.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const WarningMsg: React.FC<IProps> = ({innerText, className}): React.JSX.Element => (
   <WarningTextContent className={className}>
      {innerText} <BsExclamationTriangle />
   </WarningTextContent>
);

export default WarningMsg;
