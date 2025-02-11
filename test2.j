let key = 2;

switch(key){
    case 1:
        print(1);
        break;
    case 2:{
            print(2);
            print("not break");
        }
    case 3:
        print(3);
        break;
    case 4:
        print(4);
        break;
    default:
        print("default");
        break;
}