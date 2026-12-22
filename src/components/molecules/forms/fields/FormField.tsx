import * as React from 'react';
import ErrorMsg from 'components/atoms/ErrorMsg';
import Label from 'components/atoms/Label';
import {SelectWrapper} from 'components/atoms/SelectInputField';
import {IFormFieldError} from 'models';
import {FieldIdsContext} from 'components/molecules/forms/fields/field-context';

interface IProps {
   label: string;
   error?: IFormFieldError;
   id?: string;
   wrapper?: React.ElementType;
   children: React.ReactNode;
}

/**
 * One form field: the wrapper, its label, the input and the error line underneath.
 *
 * The label is tied to the control through an id the controls read from context,
 * so a field only needs the label text.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const FormField: React.FC<IProps> = ({
   label,
   error,
   id,
   wrapper: Wrapper = SelectWrapper,
   children
}): React.JSX.Element => {
   const generatedId = React.useId();
   const fieldId = id ?? generatedId;
   const ids = React.useMemo(() => ({id: fieldId, errorId: `${fieldId}-error`}), [fieldId]);

   return (
      <Wrapper>
         <Label htmlFor={fieldId}>{label}</Label>
         <FieldIdsContext.Provider value={ids}>{children}</FieldIdsContext.Provider>
         {error && <ErrorMsg id={ids.errorId} innerText={error.message} />}
      </Wrapper>
   );
};

export default FormField;
