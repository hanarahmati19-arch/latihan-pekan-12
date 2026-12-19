import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import type { Loan } from './loan.entity.js';

@Entity({ name: 'users' })
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 255 })
    name: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    email: string;

    @Column({ type: 'varchar', length: 255 })
    password: string;

    @CreateDateColumn({ type: 'datetime', name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
    updated_at: Date;

    @OneToMany('Loan', (loan: Loan) => loan.user)
    loans: Loan[];
}
