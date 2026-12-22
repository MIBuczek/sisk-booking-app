import * as React from 'react';
import {
   Control,
   Controller,
   FieldPath,
   FieldPathValue,
   FieldValues,
   RegisterOptions
} from 'react-hook-form';
import TextInputField from 'components/atoms/TextInputField';
import {IFormFieldError} from 'models';
import {useFieldIds} from 'components/molecules/forms/fields/field-context';

interface IProps<T extends FieldValues> {
   name: FieldPath<T>;
   control: Control<T>;
   defaultValue?: FieldPathValue<T, FieldPath<T>>;
   error?: IFormFieldError;
   rules?: RegisterOptions<T, FieldPath<T>>;
   placeholder?: string;
   disabled?: boolean;
   className?: string;
}

/**
 * Text input wired to react-hook-form.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const TextController = <T extends FieldValues>({
   name,
   control,
   defaultValue,
   error,
   rules,
   placeholder,
   disabled,
   className = 'input'
}: IProps<T>): React.JSX.Element => {
   const ids = useFieldIds();

   return (
      <Controller
         name={name}
         control={control}
         defaultValue={defaultValue}
         rules={rules}
         render={({field: {onChange, onBlur, value}}) => (
            <TextInputField
               id={ids?.id}
               aria-describedby={error ? ids?.errorId : undefined}
               onBlur={onBlur}
               value={value}
               onChange={onChange}
               invalid={!!error}
               className={className}
               placeholder={placeholder}
               disabled={disabled}
            />
         )}
      />
   );
};

export default TextController;
