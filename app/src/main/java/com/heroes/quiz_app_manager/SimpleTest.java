package com.heroes.simpleapp;

public class SimpleTest {

    public static boolean add(int a, int b, int expected) {
        return a + b == expected;
    }

    public static void main(String[] args) {
        System.out.println("SimpleTest add(2,2,4): " + add(2, 2, 4));
    }
}