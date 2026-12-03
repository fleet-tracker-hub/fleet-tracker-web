
    export type RemoteKeys = 'dispatch/App';
    type PackageType<T> = T extends 'dispatch/App' ? typeof import('dispatch/App') :any;