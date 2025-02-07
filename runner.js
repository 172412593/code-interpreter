const { Lexer } = require('./lexer');
const Parser = require('./parser');
const fs = require('fs')

class Interpreter {
    constructor() {
        this.environment = {};
        this.functions = {};
    }

    interpret(program) {
        for (const stmt of program) {
            if(this.executeStatement(stmt))return true;
        }
    }

    visitPropertyAccessExpression(stmt) {
        const object = this.environment[stmt.object.value];
        const property = stmt.property.value;
        if (Array.isArray(object))  {
            return object[property];
        } else {
            throw new Error('Invalid property access');
        }
    }

    executeStatement(stmt) {
        switch (stmt.type) {
            case 'LetStatement':
                this.environment[stmt.name.value] = this.evaluateExpression(stmt.value);
                break;
            case 'FunctionStatement':
                this.functions[stmt.name.value] = stmt;
                break;
            case 'ReturnStatement':
                this.environment['return'] = this.evaluateExpression(stmt.returnValue);
                return true;
            case 'ExpressionStatement':
                this.evaluateExpression(stmt.expression);
                break;
            case 'IfStatement':
                return this.executeIfStatement(stmt);
            case 'ForStatement':
                this.executeForStatement(stmt);
                break;    
            case 'PrintStatement':
                this.executePrintStatement(stmt);
                break;
            default:
                throw new Error(`Unknown statement type: ${stmt.type}`);
        }
    }

    executeForStatement(stmt) {
        for (this.executeStatement(stmt.init); this.evaluateExpression(stmt.condition); this.evaluateExpression(stmt.increment)) {
            this.interpret(stmt.body.statements);
        }
    }

    executeIfStatement(stmt) {
        const condition = this.evaluateExpression(stmt.condition);
        if (condition) {
            return this.interpret(stmt.consequence.statements);
        } else if (stmt.alternative) {
            return this.interpret(stmt.alternative.statements);
        }
    }

    executePrintStatement(stmt) {
        const args = stmt.arguments.map(arg => this.evaluateExpression(arg));
        console.log(...args);
    }

    evaluateExpression(expr) {
        if (!expr) {
            throw new Error('Expression is null');
        }

        switch (expr.type) {
            case 'Identifier':
                return this.environment[expr.value];
            case 'IntegerLiteral':
                return expr.value;
            case 'BooleanLiteral':
                return expr.value;
            case 'StringLiteral':
                return expr.value;    
            case 'ArrayLiteral':
                return expr.elements.map(element => this.evaluateExpression(element));
            case 'IndexExpression':
                const left = this.evaluateExpression(expr.left);
                const index = this.evaluateExpression(expr.index);
                if (Array.isArray(left)) {
                    return left[index];
                } else {
                    throw new Error('Indexing is only supported on arrays');
                }    
            case 'InfixExpression':
                const leftInfix = this.evaluateExpression(expr.left);
                const rightInfix = this.evaluateExpression(expr.right);
                return this.evaluateInfixExpression(expr.operator, leftInfix, rightInfix);
            case 'GroupedExpression':
                return this.evaluateExpression(expr.expression);
            case 'CallExpression':
                return this.evaluateCallExpression(expr);
            case 'AssignExpression':
                return this.evaluateAssignExpression(expr);
            case 'PropertyAccessExpression':
                return this.visitPropertyAccessExpression(expr);
            default:
                throw new Error(`Unknown expression type: ${expr.type}`);
        }
    }

    evaluateAssignExpression(expr) {
        const value = this.evaluateExpression(expr.value);
        if (expr.name.type === 'Identifier') {
            this.environment[expr.name.value] = value;
        } else if (expr.name.type === 'IndexExpression') {
            const array = this.evaluateExpression(expr.name.left);
            const index = this.evaluateExpression(expr.name.index);
            if (Array.isArray(array)) {
                array[index] = value;
            } else {
                throw new Error('Indexing is only supported on arrays');
            }
        }
        return value;
    }

    evaluateInfixExpression(operator, left, right) {
        switch (operator) {
            case '+':
                return left + right;
            case '-':
                return left - right;
            case '*':
                return left * right;
            case '/':
                return left / right;
            case '>':
                return left > right;
            case '<':
                return left < right;
            case '<=':
                return left <= right;
            case '>=':
                return left >= right;
            default:
                throw new Error(`Unknown operator: ${operator}`);
        }
    }

    evaluateCallExpression(expr) {
        const func = this.functions[expr.function.value];
        if (!func) {
            throw new Error(`Undefined function: ${expr.function.value}`);
        }

        const args = expr.arguments.map(arg => this.evaluateExpression(arg));
        const localEnv = { ...this.environment };

        func.parameters.forEach((param, index) => {
            localEnv[param.value] = args[index];
        });

        const interpreter = new Interpreter();
        interpreter.environment = localEnv;
        interpreter.functions = this.functions;

        interpreter.interpret(func.body.statements);

        return interpreter.environment['return'];
    }
}

// Example usage:
let code = `
    fn greet(name) {
        print("Hello, " + name + "!");
    }
    
    for(let i = 0; i < 100000; i=i+1) {
        let X = 1;
    }
    
    
    greet("Alice");
`;

code = fs.readFileSync('test.j', 'utf8');

const lexer = new Lexer(code);
const parser = new Parser(lexer);
const program = parser.parseProgram();

const interpreter = new Interpreter();

interpreter.interpret(program);

console.log(interpreter.environment);