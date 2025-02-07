fn recursion(n){
    if(n<=1){
        return 1;
    }
    return recursion(n-1)*n;

}

let a = 5;

let b = recursion(a);

for(let i=0;i<b;i=i+1){
    if(i*i<100){
        print(i);
    }
}

let arr = [a,b,100];

print(arr[1])

arr[2]=1000;

print(arr)