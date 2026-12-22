import * as React from 'react';
import ErrorMsg from 'components/atoms/ErrorMsg';
import Label from 'components/atoms/Label';
import {SelectWrapper} from 'components/atoms/SelectInputField';
import {IFormFieldError} from 'models';

interface IProps {
   label: string;
   error?: IFormFieldError;
   wrapper?: React.ElementType;
   children: React.ReactNode;
}

/**
 * One form field: the wrapper, its label, the input and the error line underneath.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const FormField: React.FC<IProps> = ({
   label,
   error,
   wrapper: Wrapper = SelectWrapper,
   children
}): React.JSX.Element => (
   <Wrapper>
      <Label>{label}</Label>
      {children}
      {error && <ErrorMsg innerText={error.message} />}
   </Wrapper>
);

export default FormField;
