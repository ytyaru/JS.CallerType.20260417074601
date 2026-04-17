const isFn = (v) => 'function'===typeof v
    , hasProto = (v) => !!v?.prototype
;
export {isFn, hasProto};
