export type ReactState<T> = [T, React.Dispatch<React.SetStateAction<T>>];
export type StateSetFn<T> = React.Dispatch<React.SetStateAction<T>>;

export interface State<T> {
    value: T;
    set: StateSetFn<T>;
}
