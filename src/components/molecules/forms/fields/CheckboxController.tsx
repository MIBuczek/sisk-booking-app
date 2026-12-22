import * as React from 'react';
import {Control, Controller, FieldPath, FieldPathValue, FieldValues} from 'react-hook-form';
import Checkbox from 'components/atoms/Checkbox';

interface IProps<T extends FieldValues> {
   name: FieldPath<T>;
   control: Control<T>;
   defaultValue?: FieldPathValue<T, FieldPath<T>>;
   disabled?: boolean;
}

/**
 * Checkbox wired to react-hook-form.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const CheckboxController = <T extends FieldValues>({
   name,
   control,
   defaultValue,
   disabled
}: IProps<T>): React.JSX.Element => (
   <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({field: {onChange, value}}) => (
         <Checkbox
            checked={value}
            className="checkbox"
            name={name}
            changeHandler={onChange}
            disabled={!!disabled}
         />
      )}
   />
);

export default CheckboxController;
