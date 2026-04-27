export const schemaOptions = {
  timestamps: true,
  versionKey: false,
  minimize: false
} as const;

export const nonNegativeIntegerValidator = {
  validator: (value: number) => Number.isInteger(value) && value >= 0,
  message: "Value must be a non-negative integer"
};

export const integerValidator = {
  validator: (value: number) => Number.isInteger(value),
  message: "Value must be an integer"
};

export const percentageBasisPointsValidator = {
  validator: (value: number) => Number.isInteger(value) && value >= 0 && value <= 10000,
  message: "Value must be an integer between 0 and 10000 basis points"
};

export const positiveQuantityValidator = {
  validator: (value: number) => Number.isFinite(value) && value > 0 && Number(value.toFixed(3)) === value,
  message: "Quantity must be positive with up to 3 decimal places"
};

export const currencyCodeField = {
  type: String,
  required: true,
  trim: true,
  uppercase: true,
  minlength: 3,
  maxlength: 3,
  default: "INR"
} as const;
