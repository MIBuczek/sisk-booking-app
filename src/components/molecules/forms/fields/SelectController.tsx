import * as React from 'react';
import {
   Control,
   Controller,
   FieldPath,
   FieldPathValue,
   FieldValues,
   RegisterOptions
} from 'react-hook-form';
import SelectInputField, {customStyles} from 'components/atoms/SelectInputField';
import {IFormFieldError, TSelect} from 'models';
import {useFieldIds} from 'components/molecules/forms/fields/field-context';

interface IProps<T extends FieldValues> {
   name: FieldPath<T>;
   control: Control<T>;
   options: TSelect[];
   defaultValue?: FieldPathValue<T, FieldPath<T>>;
   error?: IFormFieldError;
   rules?: RegisterOptions<T, FieldPath<T>>;
   placeholder?: string;
   disabled?: boolean;
   isSearchable?: boolean;
   withCustomStyles?: boolean;
}

/**
 * react-select wired to react-hook-form.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const SelectController = <T extends FieldValues>({
   name,
   control,
   options,
   defaultValue,
   error,
   rules,
   placeholder = 'Wybierz',
   disabled,
   isSearchable = true,
   withCustomStyles
}: IProps<T>): React.JSX.Element => {
   const ids = useFieldIds();

   return (
      <Controller
         name={name}
         control={control}
         defaultValue={defaultValue}
         rules={rules}
         render={({field: {onChange, onBlur, value}}) => (
            <SelectInputField
               inputId={ids?.id}
               aria-invalid={!!error || undefined}
               aria-describedby={error ? ids?.errorId : undefined}
               options={options}
               styles={withCustomStyles ? customStyles(!!error) : undefined}
               placeholder={placeholder}
               onChange={onChange}
               onBlur={onBlur}
               value={value}
               defaultValue={defaultValue}
               isDisabled={disabled}
               blurInputOnSelect
               isSearchable={isSearchable}
            />
         )}
      />
   );
};

export default SelectController;
