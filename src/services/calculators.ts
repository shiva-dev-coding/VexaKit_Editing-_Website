export type CalculatorValues = Record<string, string>;

export function calculate(id: string, values: CalculatorValues, today = new Date()) {
  if (id === "percentage-calculator") {
    const first = requiredNumber(values.first, "Enter the percentage or original value.");
    const second = requiredNumber(values.second, "Enter the number or new value.");
    if (values.mode === "change") {
      if (first === 0) throw new Error("Original value cannot be zero.");
      const change = ((second - first) / Math.abs(first)) * 100;
      if (!Number.isFinite(change)) throw new Error("These values are outside the supported calculation range.");
      return `${Math.abs(change).toFixed(2)}% ${change < 0 ? "decrease" : "increase"}`;
    }
    const result = first / 100 * second;
    if (!Number.isFinite(result)) throw new Error("These values are outside the supported calculation range.");
    return result.toLocaleString(undefined, { maximumFractionDigits: 6 });
  }

  if (id === "bmi-calculator") {
    const height = requiredNumber(values.height, "Enter height in centimetres.") / 100;
    const weight = requiredNumber(values.weight, "Enter weight in kilograms.");
    if (height <= 0 || weight <= 0) throw new Error("Height and weight must be greater than zero.");
    const heightSquared = height * height;
    if (!Number.isFinite(heightSquared) || heightSquared === 0) {
      throw new Error("These values are outside the supported calculation range.");
    }
    const bmi = weight / heightSquared;
    if (!Number.isFinite(bmi)) throw new Error("These values are outside the supported calculation range.");
    const range = bmi < 18.5 ? "Below the usual adult range"
      : bmi < 25 ? "Within the usual adult range"
        : bmi < 30 ? "Above the usual adult range" : "Higher adult range";
    return `BMI: ${bmi.toFixed(1)}\n${range}\nThis is an estimate, not a diagnosis.`;
  }

  if (id === "simple-interest-calculator" || id === "compound-interest-calculator") {
    const principal = requiredNumber(values.principal, "Enter the principal amount.");
    const annualRate = requiredNumber(values.rate, "Enter the annual interest rate.");
    const years = requiredNumber(values.years, "Enter the time in years.");
    if (principal < 0 || annualRate < 0 || years < 0) throw new Error("Principal, rate, and time cannot be negative.");
    if (id === "simple-interest-calculator") {
      const interest = principal * annualRate * years / 100;
      const total = principal + interest;
      if (!Number.isFinite(total)) throw new Error("These values are outside the supported calculation range.");
      return `Principal: ${formatNumber(principal)}\nSimple interest: ${formatNumber(interest)}\nTotal amount: ${formatNumber(total)}`;
    }
    const frequency = Number(values.frequency ?? "1");
    if (![1, 2, 4, 12, 365].includes(frequency)) throw new Error("Choose a supported compounding frequency.");
    const total = principal * (1 + annualRate / 100 / frequency) ** (frequency * years);
    const interest = total - principal;
    if (!Number.isFinite(total) || !Number.isFinite(interest)) throw new Error("These values are outside the supported calculation range.");
    return `Principal: ${formatNumber(principal)}\nCompound interest: ${formatNumber(interest)}\nTotal amount: ${formatNumber(total)}\nCompounding: ${frequency} time(s) per year`;
  }

  if (id === "time-calculator") {
    const keys = ["firstHours", "firstMinutes", "firstSeconds", "secondHours", "secondMinutes", "secondSeconds"] as const;
    const [firstHours, firstMinutes, firstSeconds, secondHours, secondMinutes, secondSeconds] = keys.map((key) => requiredNumber(values[key], "Fill in all time fields."));
    if ([firstHours, firstMinutes, firstSeconds, secondHours, secondMinutes, secondSeconds].some((value) => value < 0)) throw new Error("Time values cannot be negative.");
    if ([firstHours, firstMinutes, firstSeconds, secondHours, secondMinutes, secondSeconds].some((value) => !Number.isInteger(value))) throw new Error("Hours, minutes, and seconds must be whole numbers.");
    if ([firstMinutes, secondMinutes].some((value) => value >= 60) || [firstSeconds, secondSeconds].some((value) => value >= 60)) throw new Error("Minutes and seconds must be less than 60.");
    const first = firstHours * 3600 + firstMinutes * 60 + firstSeconds;
    const second = secondHours * 3600 + secondMinutes * 60 + secondSeconds;
    const totalSeconds = values.operation === "subtract" ? first - second : first + second;
    if (totalSeconds < 0) throw new Error("The result cannot be negative. Make the first time larger or use Add.");
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `Result: ${hours} hours, ${minutes} minutes, ${seconds} seconds\nTotal seconds: ${totalSeconds}`;
  }

  if (id === "emi-calculator") {
    const principal = requiredNumber(values.principal, "Enter the loan amount.");
    const annualRate = requiredNumber(values.rate, "Enter the annual interest rate.");
    const years = requiredNumber(values.years, "Enter the loan duration in years.");
    if (principal <= 0 || annualRate < 0 || years <= 0) {
      throw new Error("Loan amount and duration must be positive; interest cannot be negative.");
    }
    const months = Math.round(years * 12);
    if (months < 1) throw new Error("The loan duration must be at least one month.");
    const monthlyRate = annualRate / 1200;
    const emi = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate / (1 - (1 + monthlyRate) ** -months);
    const total = emi * months;
    if (!Number.isFinite(emi) || !Number.isFinite(total)) {
      throw new Error("These values are outside the supported calculation range.");
    }
    return `Estimated EMI: ${emi.toLocaleString(undefined, { maximumFractionDigits: 2 })} / month\nTotal payment: ${total.toLocaleString(undefined, { maximumFractionDigits: 2 })}\nEstimated interest: ${(total - principal).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }

  if (id === "gst-calculator") {
    const amount = requiredNumber(values.amount, "Enter the amount.");
    const rate = requiredNumber(values.rate, "Choose a GST rate.");
    if (amount < 0 || rate < 0 || rate > 100) throw new Error("Amount must be non-negative and GST rate must be between 0 and 100%.");
    const gstIncluded = values.mode === "remove";
    const base = gstIncluded ? amount / (1 + rate / 100) : amount;
    const tax = gstIncluded ? amount - base : amount * rate / 100;
    const total = gstIncluded ? amount : amount + tax;
    return `Base amount: ${formatNumber(base)}\nGST (${formatNumber(rate)}%): ${formatNumber(tax)}\n${gstIncluded ? "GST-inclusive total" : "Total with GST"}: ${formatNumber(total)}`;
  }

  if (id === "discount-calculator") {
    const amount = requiredNumber(values.amount, "Enter the original price.");
    const discount = requiredNumber(values.discount, "Enter the discount percentage.");
    if (amount < 0 || discount < 0 || discount > 100) throw new Error("Price must be non-negative and discount must be between 0 and 100%.");
    const savings = amount * discount / 100;
    return `Original price: ${formatNumber(amount)}\nDiscount: ${formatNumber(savings)} (${formatNumber(discount)}%)\nPrice after discount: ${formatNumber(amount - savings)}`;
  }

  if (id === "scientific-calculator") {
    const value = requiredNumber(values.value, "Enter a number.");
    const angle = values.angle === "radians" ? value : value * Math.PI / 180;
    let result: number;
    switch (values.operation ?? "sqrt") {
      case "sqrt":
        if (value < 0) throw new Error("Square root requires a non-negative number.");
        result = Math.sqrt(value);
        break;
      case "square": result = value ** 2; break;
      case "cube": result = value ** 3; break;
      case "sin": result = Math.sin(angle); break;
      case "cos": result = Math.cos(angle); break;
      case "tan":
        if (Math.abs(Math.cos(angle)) < 1e-12) throw new Error("Tangent is undefined for this angle.");
        result = Math.tan(angle);
        break;
      case "ln":
        if (value <= 0) throw new Error("Natural logarithm requires a number greater than zero.");
        result = Math.log(value);
        break;
      case "log":
        if (value <= 0) throw new Error("Logarithm requires a number greater than zero.");
        result = Math.log10(value);
        break;
      default: throw new Error("Choose a supported scientific operation.");
    }
    if (!Number.isFinite(result)) throw new Error("This operation is outside the supported calculation range.");
    return `${formatNumber(result)}\nOperation: ${values.operation ?? "sqrt"}${["sin", "cos", "tan"].includes(values.operation ?? "") ? ` (${values.angle === "radians" ? "radians" : "degrees"})` : ""}`;
  }

  if (id === "date-calculator") {
    const start = parseLocalDate(values.startDate);
    const end = parseLocalDate(values.endDate);
    if (!start || !end) throw new Error("Enter two valid dates.");
    const days = Math.abs(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86_400_000;
    return `${days} days between ${values.startDate} and ${values.endDate}.`;
  }

  if (id === "age-calculator") {
    const birth = parseLocalDate(values.birthDate);
    if (!birth) throw new Error("Enter a valid date of birth.");
    const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (birth > currentDate) throw new Error("Enter a valid date in the past.");
    let years = currentDate.getFullYear() - birth.getFullYear();
    let months = currentDate.getMonth() - birth.getMonth();
    let days = currentDate.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return `${years} years, ${months} months and ${days} days`;
  }

  if (id === "unit-converter") return convertUnits(values);
  if (id === "temperature-converter") return convertUnits({ ...values, type: "temperature" });
  if (id === "length-converter") return convertUnits({ ...values, type: "length" });
  if (id === "weight-converter") return convertUnits({ ...values, type: "mass" });
  if (id === "area-converter") return convertUnits({ ...values, type: "area" });
  if (id === "storage-converter") return convertUnits({ ...values, type: "storage" });
  if (id === "volume-converter") return convertUnits({ ...values, type: "volume" });
  if (id === "speed-converter") return convertUnits({ ...values, type: "speed" });
  throw new Error("This calculator is not available.");
}

function convertUnits(values: CalculatorValues) {
  const value = requiredNumber(values.value, "Enter a value to convert.");
  const type = values.type ?? "length";
  const from = values.from ?? "";
  const to = values.to ?? "";
  if (type === "temperature") {
    const units = ["Celsius", "Fahrenheit", "Kelvin"];
    if (!units.includes(from) || !units.includes(to)) throw new Error("Choose valid temperature units.");
    const kelvin = from === "Fahrenheit" ? (value - 32) * 5 / 9 + 273.15
      : from === "Celsius" ? value + 273.15 : value;
    if (kelvin < 0) throw new Error("Temperature cannot be below absolute zero.");
    const result = to === "Fahrenheit" ? (kelvin - 273.15) * 9 / 5 + 32
      : to === "Celsius" ? kelvin - 273.15 : kelvin;
    if (!Number.isFinite(result)) throw new Error("These values are outside the supported calculation range.");
    return `${result.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${to}`;
  }
  if (value < 0) throw new Error("Unit values cannot be negative.");
  const factorsByType: Record<string, Record<string, number>> = {
    length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Foot: 0.3048, Inch: 0.0254 },
    mass: { Kilogram: 1, Gram: 0.001, Pound: 0.45359237, Ounce: 0.028349523125 },
    area: { "Square meter": 1, "Square kilometer": 1_000_000, "Square centimeter": 0.0001, Hectare: 10_000, Acre: 4046.8564224, "Square foot": 0.09290304 },
    storage: { Byte: 1, Kilobyte: 1000, Megabyte: 1_000_000, Gigabyte: 1_000_000_000, Kibibyte: 1024, Mebibyte: 1_048_576, Gibibyte: 1_073_741_824 },
    volume: { Liter: 1, Milliliter: 0.001, "Cubic meter": 1000, "US gallon": 3.785411784, "Imperial gallon": 4.54609 },
    speed: { "Meter per second": 1, "Kilometer per hour": 1 / 3.6, "Mile per hour": 0.44704, Knot: 0.5144444444 },
  };
  const factors = factorsByType[type];
  if (!factors) throw new Error("Choose a supported conversion type.");
  if (!(from in factors) || !(to in factors)) throw new Error("Choose valid units to convert.");
  const result = value * factors[from] / factors[to];
  if (!Number.isFinite(result)) throw new Error("These values are outside the supported calculation range.");
  return `${result.toLocaleString(undefined, { maximumFractionDigits: 8 })} ${to}`;
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) throw new Error("These values are outside the supported calculation range.");
  return value.toLocaleString(undefined, { maximumFractionDigits: 6 });
}

function requiredNumber(value: string | undefined, message: string) {
  if (value === undefined || value.trim() === "") throw new Error(message);
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error("Enter a valid number.");
  return number;
}

function parseLocalDate(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1) return null;
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}
