
    export type RemoteKeys = 'map/App';
    type PackageType<T> = T extends 'map/App' ? typeof import('map/App') :any;