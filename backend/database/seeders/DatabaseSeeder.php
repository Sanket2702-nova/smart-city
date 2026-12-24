<?php

namespace Database\Seeders;

use App\Models\Complaint;
use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'garbage', 'head_email' => 'sanitation.head@smartcity.gov', 'phone' => '+919999988881'],
            ['name' => 'road', 'head_email' => 'roads.head@smartcity.gov', 'phone' => '+919999988882'],
            ['name' => 'traffic', 'head_email' => 'traffic.head@smartcity.gov', 'phone' => '+919999988883'],
            ['name' => 'water', 'head_email' => 'water.head@smartcity.gov', 'phone' => '+919999988884'],
            ['name' => 'light', 'head_email' => 'lights.head@smartcity.gov', 'phone' => '+919999988885'],
        ];

        foreach ($departments as $dept) {
            Department::firstOrCreate(['name' => $dept['name']], $dept);
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@smartcity.gov'],
            [
                'name' => 'Anita Sharma',
                'password' => 'password123',
                'role' => 'admin',
                'phone' => '+919800000001',
            ]
        );

        $officer = User::firstOrCreate(
            ['email' => 'officer@smartcity.gov'],
            [
                'name' => 'Ramesh Kumar',
                'password' => 'password123',
                'role' => 'officer',
                'phone' => '+919800000002',
            ]
        );

        $citizen = User::firstOrCreate(
            ['email' => 'citizen@gmail.com'],
            [
                'name' => 'Rahul Patel',
                'password' => 'password123',
                'role' => 'citizen',
                'phone' => '+919800000003',
            ]
        );

        if (Complaint::count() === 0) {
            $roadDept = Department::where('name', 'road')->first();

            Complaint::create([
                'title' => 'Overflowing dustbin in market area',
                'description' => 'The garbage bin near Santacruz market is overflowing and spreading bad odor.',
                'category' => 'garbage',
                'priority' => 'medium',
                'status' => 'pending',
                'location_address' => 'Santacruz Market, Mumbai',
                'location_latitude' => 19.0815,
                'location_longitude' => 72.8402,
                'citizen_id' => $citizen->id,
                'image_url' => 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=500',
            ]);

            Complaint::create([
                'title' => 'Deep pothole causing accidents',
                'description' => 'Large potholes on Link Road highway are dangerous for bikers.',
                'category' => 'road',
                'priority' => 'high',
                'status' => 'assigned',
                'location_address' => 'Link Road, Andheri West, Mumbai',
                'location_latitude' => 19.1197,
                'location_longitude' => 72.8277,
                'citizen_id' => $citizen->id,
                'department_id' => $roadDept?->id,
                'officer_id' => $officer->id,
                'image_url' => 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500',
            ]);

            Complaint::create([
                'title' => 'Broken street light at junction',
                'description' => 'Streetlight is completely broken for 3 days, causing dark spot risks.',
                'category' => 'light',
                'priority' => 'medium',
                'status' => 'resolved',
                'location_address' => 'Juhu Tara Road, Juhu, Mumbai',
                'location_latitude' => 19.0988,
                'location_longitude' => 72.8264,
                'citizen_id' => $citizen->id,
                'completion_notes' => 'Replaced bulb and rewired power conduit.',
                'completion_image_url' => 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=500',
                'resolved_at' => now(),
            ]);
        }
    }
}
