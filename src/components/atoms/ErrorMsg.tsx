import * as React from 'react';
import {BsExclamationCircle} from 'react-icons/bs';
import styled from 'styled-components';

const ErrorTextContent = styled.span`
   font-size: 12px;
   color: ${({theme}) => theme.error};
   font-weight: 600;
   display: flex;
   align-items: center;
   letter-spacing: -0.5px;
   position: relative;
   top: 3px;
   text-transform: none;

   svg {
      height: 15px;
      width: 12px;
      margin-left: 3px;
   }
`;

interface IProps {
   id?: string;
   innerText?: string;
}

/**
 * Error Message Component.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const ErrorMsg: React.FC<IProps> = ({id, innerText = ''}): React.JSX.Element => (
   <ErrorTextContent id={id}>
      {innerText} <BsExclamationCircle />
   </ErrorTextContent>
);

export default ErrorMsg;
