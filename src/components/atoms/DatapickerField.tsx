/* eslint-disable no-nested-ternary */
import * as React from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import styled from 'styled-components';
import omitProps from 'style/styledProps';
import ReactDatePicker, {DatePickerProps} from 'react-datepicker';

interface DataPickerType {
   invalid?: boolean;
   disabled?: boolean;
}

/**
 * React Data Picker Element
 */
const BaseDatePicker = ReactDatePicker as unknown as React.ComponentType<
   DatePickerProps & DataPickerType
>;

export const DataPickerField = styled(BaseDatePicker).withConfig({
   shouldForwardProp: omitProps('invalid')
})`
   width: 190px;
   height: 35px;
   border-radius: 10px;
   background: #eaeaea;
   border: ${({theme}) => `1px solid ${theme.green}`};
   color: ${({theme}) => theme.darkGrey};
   font-size: ${({theme}) => theme.fontSize.s};
   font-weight: ${({theme}) => theme.bold};
   padding: 10px;
   text-align: center;
   letter-spacing: -0.5px;
   border-color: ${({invalid, disabled}) =>
      invalid ? '#cc0000' : disabled ? '#b9b8b8' : '#afbf36'};
   transition: 0.4s;

   &:active,
   &:focus {
      box-shadow: inset 0px -17px 15px -25px rgb(66 68 90);
   }

   &::placeholder {
      color: #b9b8b8;
   }

   &:disabled {
      color: #b9b8b8;
   }
`;
