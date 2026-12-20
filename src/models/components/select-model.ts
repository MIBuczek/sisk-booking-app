import {SIZE_OPTIONS} from 'utils';

interface TSelect<T = string> {
   label: string;
   value: T;
}

type IBuildingOptions = Record<string, TSelect[]>;

type ISizeFieldOptions = Record<string, Record<string, SIZE_OPTIONS[]>>;

export type {TSelect, IBuildingOptions, ISizeFieldOptions};
