package com.banking.util;

import java.util.Random;

public class AccountNumberGenerator {
    public static String generate() {
        Random random = new Random();
        StringBuilder sb = new StringBuilder("SECB");
        for (int i = 0; i < 12; i++) sb.append(random.nextInt(10));
        return sb.toString();
    }
}
