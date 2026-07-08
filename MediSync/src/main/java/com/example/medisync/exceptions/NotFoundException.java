package com.example.medisync.exceptions;

public class NotFoundException extends RuntimeException{
    public NotFoundException(String ex){
        super(ex);
    }
}
