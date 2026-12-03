
    export type RemoteKeys = 'map/App' | 'map/Map';
    type PackageType<T> = T extends 'map/Map' ? typeof import('map/Map') :T extends 'map/App' ? typeof import('map/App') :any;