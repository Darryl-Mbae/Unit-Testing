// Lesson: Writing your first tests
import { describe, it, expect } from "vitest";
import { calculateAverage, fizzBuzz, max } from "../intro";

describe("max", () => {
    it('should return the first argument if it is greater', () => {
        expect(max(2, 1)).toBe(2);
    });

    it('should return the second argument if it is greater', () => {
        expect(max(1, 2)).toBe(2);
    });

     it('should return the first argument if equal', () => {
        expect(max(1, 1)).toBe(1);
    });
});


describe("fizzBuzz", () => {
    it('should return "Fizz" if n is divisible by 3', () => {
        expect(fizzBuzz(3)).toBe("Fizz");
    });
     it('should return "Buzz" if n is divisible by 5', () => {
        expect(fizzBuzz(5)).toBe("Buzz");
    });
     it('should return "FizzBuzz" if n is divisible by both 3 and 5', () => {
        expect(fizzBuzz(15)).toBe("FizzBuzz");
    });
     it('should return the number as a string if it is not divisible by 3 or 5', () => {
        expect(fizzBuzz(1)).toBe("1");
    });
});


describe("calculateAverage", () => {
    it('should return not a number if given an empty array', () => {
        expect(calculateAverage([])).toBe(NaN);
    });

    it('should calculate average of an array of single element', () => {
        expect(calculateAverage([5])).toBe(5);
    });

    it('should calculate average of an array of two elements', () => {
        expect(calculateAverage([5, 10])).toBe(7.5);
    });
    it('should calculate average of an array of three elements', () => {
        expect(calculateAverage([5, 10, 15])).toBe(10);
    });
});
